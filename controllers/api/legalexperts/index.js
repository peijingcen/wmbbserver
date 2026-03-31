'use strict';

//var platUserModel = require('../../../models/platUser.js');
//var userModel = require('../../../models/wmbbusers.js');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var legalexpertsModel = require('../../../models/legalexperts.js');

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		var user;
		if (req.query.userName!='') {
			wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
				user = UserInfo.user;
				console.log('user='+user);
				if (result) {
					legalexpertsModel.getlegalexpertsCount( req.query.legalexperts, function(err, resultCount) {
						console.log('legalexperts1='+req.query.legalexperts);
						if (!err) {
							legalexpertsModel.getlegalexperts(req.query.rowCount, req.query.pageIndex, user, req.query.legalexperts, function(err, result) {
								console.log('legalexperts2='+req.query.legalexperts);
								res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
								',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
							});
						}
						else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
				}else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else {
			legalexpertsModel.getlegalexpertsCount(req.query.legalexperts, function(err, resultCount) {
				console.log('err='+err);
				if (!err) {
					legalexpertsModel.getlegalexpertsNulluser(req.query.rowCount, req.query.pageIndex, req.query.legalexperts, function(err, result) {
						res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
						',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
					});
				}
				else {
					res.end('{"err":true,"errMsg":"操作异常。"}');
				}
			});			
		}
	});

	router.post('/', function (req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				legalexpertsModel.existslegalexperts(req.body.user, function(err, result) {
					if (result.length) {
						res.end('{"err":true,"errMsg":"该专家已存在。"}');
					}
					else {
						legalexpertsModel.newlegalexperts(req.body.user,req.body.range,req.body.introduce,req.body.region, function(err, result) {
							res.end('{"err":false,"errMsg":"","legalexperts":' + result.insertId + '}');
						});
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/enable/:legalexperts', function(req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				legalexpertsModel.editenable(req.params.legalexperts,req.body.enable, function(err, result) {
					res.end('{"err":false,"errMsg":"","legalexperts":' + req.params.legalexperts + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/item/:legalexperts', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
			user = UserInfo.user;
			if (result) {
				legalexpertsModel.getlegalexpertsItems(req.params.legalexperts, user, function(err, result) {
					res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(result) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
	
	router.get('/detail/:legalexpertsitem', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
			user = UserInfo.user;
			if (result) {
				legalexpertsModel.getlegalexpertsItem(req.params.legalexpertsitem, user, function(err, result) {
					console.log('result='+JSON.stringify(result));
					res.end('{"err":false,"errMsg":"","legalexpertsitem":' + JSON.stringify(result[0]) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});	

	router.get('/detailchat/:legalexperts', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				legalexpertsModel.getlegalexpertsItemByuser(req.params.legalexperts, user, function(err, result) {
					res.end('{"err":false,"errMsg":"","legalexpertsitem":' + JSON.stringify(result[0]) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});	
	
}	