'use strict';

var fs = require('fs');
var path = require('path');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var enquModel = require('../../../models/simpenqu.js');
var perscoreModel = require('../../../models/perscore.js');
var evaluationModel = require('../../../models/evaluation.js');
var interactModel = require('../../../models/interact.js');

module.exports = function (router) {
	router.post('/', function (req, res) {
		var score,balance,compName,compAlia;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				//console.log('result='+ JSON.stringify(result));
				wmbbuserModel.getUser(req.body.user, 0, function (err, userresult) {
					//console.log('userresult='+ JSON.stringify(userresult));
					if (!err) {
						compAlia = userresult[0].compAlia;
						compName = userresult[0].compName;
						enquModel.newEnqu(req.body.userName, req.body.serv, req.body.depaPort, req.body.destPort, req.body.carrLabe, 
						req.body.enquMemo, req.body.ccto, req.body.mngr, req.body.sendTo, function (err, simpenqu){
							
							perscoreModel.existperscore(req.body.user,'SEN',function(err, perscoreresult) {
								if (perscoreresult[0].rcount<10) {
									perscoreModel.newperscore(req.body.user, 'SEN', simpenqu.insertId, '发起询盘');
								}
							});
							
							evaluationModel.existsCount(req.body.user, req.body.serv, 0, req.body.depaPort, req.body.destPort, 0, function(err, result){
								if (result[0].EvalClassStat>0) {
									evaluationModel.EditenquEvalClassStat(req.body.user, req.body.serv, 0, req.body.depaPort, req.body.destPort, 0);
								} else {
									evaluationModel.newEvalClassStat(req.body.user, req.body.serv, 0, req.body.depaPort, req.body.destPort, 0, 1, 0, 0);
								}
							});
							res.end('{"err":false,"errMsg":"","simpenqu":' + simpenqu.insertId + '}');                    	
						});
					}else {
						res.end('{"err":true,"errMsg":"用户信息有误"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/interact/', function(req, res) {		
		interactModel.getinteracts(req.query.Type, function(err, result) {
			if (!err&&result.length>0) {
				console.log('result='+JSON.stringify(result));
				res.end('{"err":false,"errMsg":"","interact":' + JSON.stringify(result[0]) + '}');					
			} else {
				res.end('{"err":true,"errMsg":"","interact":""}');
			}
		});
	});

	router.put('/:simpenqu/', function (req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				enquModel.editState(req.params.simpenqu, req.body.enquStat, function (err, result) {
					//console.log('err='+err);
					if (!err) {
						res.end('{"err":false,"errMsg":"","simpenqu":' + req.params.simpenqu + '}');
					} else {
						res.end('{"err":true,"errMsg":"操作询盘失败。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/', function (req, res) {
		var c, p ,user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result, userInfo) {
			//console.log(JSON.stringify(result));
			if (result) {
			user = userInfo.user;
			enquModel.getSimpEnqusCount(req.query.userName, req.query.serv, req.query.enquer, req.query.depaPort,
			  req.query.destPort, req.query.enquTimeFrom, req.query.enquTimeTo, req.query.enquStat, req.query.IsTimeout,
			  function (err, resultCount) {
				//console.log('w='+JSON.stringify(resultCount));
					enquModel.getSimpEnqus(req.query.rowCount, req.query.pageIndex, req.query.userName, user, req.query.serv, req.query.enquer, req.query.depaPort,
					  req.query.destPort, req.query.enquTimeFrom, req.query.enquTimeTo, req.query.enquStat, req.query.IsTimeout,
					  function (err, resultList) {
						//console.log('w='+JSON.stringify(resultList));
						res.end('{"err":false,"errMsg":"","rowCount":' + resultList.length + ',"rows":' +JSON.stringify(resultList) + '}');
					  });            
			  });
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:simpenqu/', function (req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result,userInfo) {
			if (result) {
				enquModel.getSimpEnqu(req.params.simpenqu, function (err, result) {
					console.log('result='+JSON.stringify(result));
					if (result.length) {
						res.end('{"err":false,"errMsg":"","simpenqu":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"该询盘不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
};