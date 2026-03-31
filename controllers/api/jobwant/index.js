'use strict';

var wmbbuserModel = require('../../../models/wmbbusers.js');
var jobwantModel = require('../../../models/jobwant.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		console.log(11);
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			//console.log('result'+JSON.stringify(result));
			if (result) {
				console.log(22);
				jobwantModel.getjobwantCount(function(err, resultCount) {
					if (!err) {
						jobwantModel.getjobwants(req.query.rowCount, req.query.pageIndex,
							req.query.hiringName, req.query.salary,
							function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":' +
									resultCount[0].totalRows +
									',"rowCount":' + result.length + ',"rows":' +
									JSON.stringify(result) + '}');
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

	//详情
	router.get('/ByID/:jobwant/', function(req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			console.log('result' + JSON.stringify(result));
			if (result) {
				jobwantModel.getjobwant(req.params.jobwant, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","jobwant":' + JSON.stringify(
							result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"人才信息不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"token失效。"}');
			}
		});
	});

	//修改
	router.put('/Edit/:wxtoken/', function(req, res) {
		jobwantModel.getjobwantBywxtoken(req.params.wxtoken, function(err, result) {
			if (result.length>0) {
				jobwantModel.editjobwant(req.params.wxtoken, req.body.Name, req.body.borndate, req.body.port, 
					req.body.hiring, req.body.salary, req.body.sex, req.body.marriage,
					req.body.education, req.body.workingyears, req.body.workexperience,
					req.body.Telephone, req.body.Gradschool, req.body.major,
					function(err, result) {
						if (result.affectedRows) {
							res.end('{"err":false,"errMsg":"","jobwant":"' + req.params.wxtoken +'"}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
			} else {
				jobwantModel.newjobwant(req.params.wxtoken, req.body.Name, req.body.borndate, req.body.port, req.body.hiring, req.body.salary, req.body.sex, 
					req.body.marriage, req.body.education, req.body.workingyears, req.body.workexperience,
					req.body.Telephone, req.body.Gradschool, req.body.major, function(err, result) {
						if(result.affectedRows) {
							res.end('{"err":false,"errMsg":"","jobwant":' + result.insertId + '}');
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
				//res.end('{"err":true,"errMsg":"人才信息不存在。"}');
			}
		});
	});

	//详情
	router.get('/Bywxtoken/', function(req, res) {
		jobwantModel.getjobwantBywxtoken(req.query.recwxtoken, function(err, result) {
			if (result.length) {
				res.end('{"err":false,"errMsg":"","jobwant":' + JSON.stringify(result[0]) + '}');
			} else {
				res.end('{"err":false,"errMsg":"","jobwant":""}');
			}
		});
	});
};