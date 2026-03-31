'use strict';

var userModel = require('../../../models/user.js');
var perscoreModel = require('../../../models/perscore.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) { //user, EType, TimeFrom, TimeTo
				perscoreModel.getperscoresCount(req.query.user, req.query.EType, req.query.TimeFrom,
					req.query.TimeTo,
					function(err, resultCount) {
						if (!err) {
							perscoreModel.getperscores(req.query.rowCount, req.query.pageIndex,
								req.query.user, req.query.EType, req.query.preTimeFrom, req.query.preTimeTo,
								function(err, result) {
									res.end('{"err":false,"errMsg":"","totalRows":' +
										resultCount[0].totalRows +
										',"rowCount":' + result.length +
										',"rows":' + JSON.stringify(result) + '}');
								});
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if (result) {
				perscoreModel.newperscore(req.body.user, req.body.EType, req.body.ID, req.body.Remark,
					function(err, result) {
						if (result.affectedRows) {
							res.end('{"err":false,"errMsg":"","perscore":' + result.insertId +'}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"token失效。"}');
			}
		});
	});

	//兑换比例
	router.get('/ChTOM/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) { //user, EType, TimeFrom, TimeTo
				perscoreModel.getperscorebyType('CH', function(err, result) {
					res.end('{"err":false,"errMsg":"","score":' + result[0].score + '}');
				});
			} else {
				res.end('{"err":true,"errMsg":"token失效。"}');
			}
		});
	});

	//兑换比例
	router.get('/BydayByuser/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) { //user, EType, TimeFrom, TimeTo
				perscoreModel.getperscoreBydayByuser(user, function(err, result) {
					res.end('{"err":false,"errMsg":"","score":' + JSON.stringify(result[0]) + '}');
				});
			} else {
				res.end('{"err":true,"errMsg":"token失效。"}');
			}
		});
	});

	//积分换钱
	router.put('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if (result) {
				perscoreModel.changeperscore(req.body.user, req.body.EType, req.body.ID, req.body.score, req.body.amount, req.body.Remark,
					function(err, resChg) { //(user, EType, ID, score, amount, remark, callback)
						if (!err) {
							res.end('{"err":false,"errMsg":"" }');
						} else {
							res.end('{"err":true,"errMsg":' + resChg + '}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"token失效。"}');
			}
		});
	});

	//visit
	router.get('/VISITLINK/', function(req, res) {
		var user;
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
			
			if (result) {
				user=msg.user; 
				perscoreModel.existperscore(user,'LINK',function(err, perscoreresult) {
					if (perscoreresult[0].rcount<3) {   //链接多了后，这里要改
						perscoreModel.existvisilink(user, req.query.url, function(err, visitresult){
							if (visitresult[0].rcount<1) {
								perscoreModel.newperscore(user, 'LINK', 0, '点击广告');
							}
						});
					}
					perscoreModel.newvisilink(user,req.query.url,function(err, reurl) {
						if (!err) {
							res.end('{"err":false,"errMsg":"" }');
						} else {
							res.end('{"err":true,"errMsg": ""}');
						}
					});
				});
			} else {
				perscoreModel.newvisilink(0,req.query.url,function(err, reurl) {
					if (!err) {
						res.end('{"err":false,"errMsg":"" }');
					} else {
						res.end('{"err":true,"errMsg": ""}');
					}
				});
			}
		});
	});

};